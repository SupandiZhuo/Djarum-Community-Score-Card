import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PREMIUM_EASING } from '@/lib/motion'

export interface LiquidTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
  showCharCount?: boolean
}

export const LiquidTextarea = React.forwardRef<HTMLTextAreaElement, LiquidTextareaProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      showCharCount = false,
      maxLength,
      value,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId()
    const textareaId = id || generatedId
    const charCount = typeof value === 'string' ? value.length : 0

    return (
      <div className="w-full space-y-1.5">
        <div className="flex items-center justify-between">
          {label && (
            <label
              htmlFor={textareaId}
              className="form-label"
            >
              {label}
            </label>
          )}
          {showCharCount && maxLength && (
            <span className="text-[11px] font-medium text-slate-500 tabular-nums">
              {charCount} / {maxLength}
            </span>
          )}
        </div>

        <div className="relative">
          <textarea
            id={textareaId}
            ref={ref}
            value={value}
            aria-invalid={Boolean(error)}
            disabled={disabled}
            maxLength={maxLength}
            className={cn(
              'form-control w-full text-sm outline-none p-3.5 min-h-[104px] resize-y',
                      error && 'border-rose-400 focus:ring-rose-400/20',
              disabled && 'opacity-60 cursor-not-allowed bg-slate-100/50',
              className
            )}
            {...props}
          />
        </div>

        <AnimatePresence mode="wait">
          {error ? (
            <motion.p
              key="error"
              initial={{ opacity: 0, y: -4, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -4, height: 0 }}
              transition={{ duration: 0.18, ease: PREMIUM_EASING }}
              role="alert"
              className="flex items-center gap-1.5 text-xs font-medium text-rose-500"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </motion.p>
          ) : helperText ? (
            <p className="text-xs text-slate-500">{helperText}</p>
          ) : null}
        </AnimatePresence>
      </div>
    )
  }
)

LiquidTextarea.displayName = 'LiquidTextarea'
