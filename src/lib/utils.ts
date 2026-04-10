import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNaira(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num)
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

export const ORDER_STATUS_STEPS = ['ORDER_PLACED', 'ASSEMBLED', 'SCHEDULED', 'COMPLETED'] as const
export type OrderStatus = (typeof ORDER_STATUS_STEPS)[number] | 'PENDING_PAYMENT' | 'CREATED'

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'Pending Payment',
  CREATED: 'Order Placed',
  ORDER_PLACED: 'Order Placed',
  ASSEMBLED: 'System Assembled',
  SCHEDULED: 'Installation Scheduled',
  COMPLETED: 'Installation Complete',
}

export const STATUS_COLORS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'text-brand-yellow',
  CREATED: 'text-brand-yellow',
  ORDER_PLACED: 'text-brand-yellow',
  ASSEMBLED: 'text-brand-blue',
  SCHEDULED: 'text-brand-lime',
  COMPLETED: 'text-green-400',
}
