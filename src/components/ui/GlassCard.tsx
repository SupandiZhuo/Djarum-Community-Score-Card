import * as React from 'react'
import { motion, type HTMLMotionProps } from 'motion/react'
import { cn } from '@/lib/utils'

export interface LiquidGlassCardProps
  extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children?: React.ReactNode
  variant?: 'default' | 'subtle' | 'elevated' | 'sunken'
  hasSpecularEdge?: boolean
}

export const LiquidGlassCard = React.forwardRef<HTMLDivElement, LiquidGlassCardProps>(
  (
    {
      className,
      children,
      variant = 'default',
      hasSpecularEdge = true,
      ...props
    },
    ref
  ) => {
    const variantStyles = {
      default: 'liquid-glass-card',
      subtle: 'liquid-glass-subtle',
      elevated:
        'bg-white/80 backdrop-blur-md border border-slate-200/90 shadow-[0_12px_28px_-6px_rgba(18,44,69,0.08)]',
      sunken:
        'bg-slate-100/50 backdrop-blur-sm border border-slate-200/60 shadow-[inset_0_2px_4px_rgba(0,0,0,0.03)]',
    }

    return (
      <motion.div
        ref={ref}
        className={cn(
          'relative rounded-2xl overflow-hidden transition-all duration-200',
          variantStyles[variant],
          hasSpecularEdge && 'liquid-specular-edge',
          className
        )}
        {...props}
      >
        {children}
      </motion.div>
    )
  }
)

LiquidGlassCard.displayName = 'LiquidGlassCard'

export const GlassCardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div
    className={cn(
      'p-6 pb-4 border-b border-slate-200/60 flex items-center justify-between gap-4',
      className
    )}
    {...props}
  >
    {children}
  </div>
)

export const GlassCardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div className={cn('p-6', className)} {...props}>
    {children}
  </div>
)

export const GlassCardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div
    className={cn(
      'p-6 pt-4 border-t border-slate-200/60 flex items-center justify-between gap-4',
      className
    )}
    {...props}
  >
    {children}
  </div>
)
