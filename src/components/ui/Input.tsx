import { cn } from '../../lib/utils'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'

interface InputProps extends ComponentPropsWithoutRef<'input'> {
  label?: string
  error?: string
  icon?: ReactNode
}

export function Input({ label, error, icon, className, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-white/70">{label}</label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30">
            {icon}
          </span>
        )}
        <input
          className={cn(
            'w-full rounded-xl bg-surface-700 border border-white/10 text-white placeholder:text-white/25',
            'px-4 py-3 text-sm transition-all duration-200',
            'focus:outline-none focus:border-brand-blue/60 focus:ring-2 focus:ring-brand-blue/20',
            'hover:border-white/20',
            icon && 'pl-10',
            error && 'border-red-500/50 focus:border-red-500/60 focus:ring-red-500/20',
            className
          )}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

interface TextareaProps extends ComponentPropsWithoutRef<'textarea'> {
  label?: string
  error?: string
}

export function Textarea({ label, error, className, ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-white/70">{label}</label>}
      <textarea
        className={cn(
          'w-full rounded-xl bg-surface-700 border border-white/10 text-white placeholder:text-white/25',
          'px-4 py-3 text-sm transition-all duration-200 resize-none',
          'focus:outline-none focus:border-brand-blue/60 focus:ring-2 focus:ring-brand-blue/20',
          error && 'border-red-500/50',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
