import * as React from 'react'
import { cn } from '@/lib/utils'

export interface LiquidBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'brand' | 'neutral' | 'success' | 'outline'
  size?: 'sm' | 'md'
}

export const LiquidBadge: React.FC<LiquidBadgeProps> = ({
  children,
  variant = 'brand',
  size = 'md',
  className,
  ...props
}) => {
  const variantStyles = {
    brand:
      'bg-[#317CB3]/10 text-[#317CB3] border border-[#317CB3]/25',
    neutral:
      'bg-slate-100 text-slate-700 border border-slate-200',
    success:
      'bg-emerald-500/10 text-emerald-600 border border-emerald-500/25',
    outline:
      'bg-transparent text-slate-600 border border-slate-300',
  }

  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5 font-semibold',
    md: 'text-xs px-2.5 py-1 font-medium',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md select-none tracking-wide',
        sizeStyles[size],
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}
